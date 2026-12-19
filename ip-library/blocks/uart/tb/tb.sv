`timescale 1ns/1ps
module tb;
    reg clk=0, rst_n=1, tx_valid=0, rx_ready=0, serial=1, loop_en=0;
    reg [7:0] tx_data=0;
    wire tx,tx_ready,rx_valid,parity_error,frame_error,overrun;
    wire [7:0] rx_data;
    wire rx=loop_en?tx:serial;
    always #5 clk=~clk;
    // Default baud at 16 cycles per bit. Two additional receivers exercise parity.
    uart #(.CLK_HZ(1843200)) dut(.*);
    wire [1:0] ptx,perr,pvalid,pframe;
    wire [7:0] pdata [0:1];
    reg [1:0] ps=2'b11;
    reg p_ready=0;
    for(genvar g=0;g<2;g=g+1) begin: variants
        wire unused_ready,unused_over;
        uart #(.CLK_HZ(2000000),.BAUD(100000),.PARITY(g+1))
            u(.clk(clk),.rst_n(rst_n),.tx_valid(tx_valid),.tx_data(tx_data),
              .tx_ready(unused_ready),.tx(ptx[g]),.rx(ps[g]),.rx_ready(p_ready),
              .rx_data(pdata[g]),.rx_valid(pvalid[g]),.frame_error(pframe[g]),
              .parity_error(perr[g]),.overrun(unused_over));
    end
    integer passed = 0, failed = 0;
    task automatic check(input bit ok, input string label);
        if (ok) begin
            $display("[PASS] %s", label);
            passed = passed + 1;
        end else begin
            $display("[FAIL] %s", label);
            failed = failed + 1;
        end
    endtask
    task automatic finish_tests;
        $display("SUMMARY pass=%0d fail=%0d", passed, failed);
        if (failed != 0) $fatal(1, "mismatch");
        $finish;
    endtask
    initial #3000000 $fatal(1,"timeout");

    integer drops=0,i,k;
    reg [31:0] seed=32'h00c0ffee;
    reg good;
    always @(posedge clk) if(overrun) drops=drops+1;
    task automatic send(input [7:0] value);
        @(negedge clk);
        while(!tx_ready) @(negedge clk);
        tx_data=value; tx_valid=1;
        @(negedge clk);tx_valid=0;
    endtask
    task automatic drive(input [7:0] value,input bit bad);
        integer j;
        begin
            serial=0; #160;
            for(j=0;j<8;j=j+1) begin serial=value[j]; #160; end
            serial=!bad; #160; serial=1; #160;
        end
    endtask
    task automatic parity_drive(input [7:0] value,input bit corrupt);
        integer j;
        begin
            ps=0; #200;
            for(j=0;j<8;j=j+1) begin ps={2{value[j]}}; #200; end
            ps={!(^value),^value}^{2{corrupt}}; #200;
            ps=3; #200;
        end
    endtask
    task automatic take;
        @(negedge clk);rx_ready=1;
        @(negedge clk);rx_ready=0;
    endtask
    initial begin
        #1 rst_n=0; #26;
        check(tx && tx_ready && !rx_valid,"idle under reset");
        rst_n=1;
        #30;serial=0; #30;serial=1; #1800;
        check(!rx_valid,"reject short start");
        if($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(1,dut);
        end
        loop_en=1;
        fork
            begin send(8'h41); end
            begin
                @(negedge tx); #80;
                good=tx===0;
                for(k=0;k<8;k=k+1) begin
                    #160; good=good && (tx===tx_data[k]);
                end
                #160; check(good && tx===1,"independent TX decoder 0x41");
            end
            begin
                @(negedge ptx[0]); #1900;
                check(ptx===2'b10,"even and odd TX parity");
                #200;check(ptx===2'b11,"parity stop bits");
            end
        join
        check(rx_valid && rx_data==8'h41 && !frame_error && !parity_error,"loopback");
        take();loop_en=0;
        if($test$plusargs("wave")) $dumpoff;
        parity_drive(8'ha1,0);
        check(pvalid==3 && perr==0 && pframe==0 && pdata[0]==8'ha1 && pdata[1]==8'ha1,"correct even and odd RX");
        @(negedge clk);p_ready=1;@(negedge clk);p_ready=0;
        parity_drive(8'h73,1);
        check(pvalid==3 && perr==3 && pframe==0,"corrupt parity");
        drive(8'h59,1);
        drive(8'h0f,0);
        check(rx_valid && frame_error && rx_data==8'h59,"framing error retained while stalled");
        take();
        check(rx_valid && !frame_error && rx_data==8'h0f,"resume after bad stop");
        take();
        for(i=0;i<17;i=i+1) drive(i[7:0],0);
        check(drops==1 && !overrun && rx_data==0,"one-cycle overrun on 17th byte");
        good=1;
        for(i=0;i<16;i=i+1) begin
            good=good && rx_valid && rx_data==i[7:0];
            take();
        end
        check(good && !rx_valid,"RX FIFO order and drop newest");
        for(i=0;i<32;i=i+1) begin
            seed=seed*32'd1664525+32'd1013904223;
            #(1+int'(seed[3:0]));
            drive(seed[23:16],0);
            check(rx_valid && rx_data==seed[23:16] && !frame_error && !parity_error,
                  $sformatf("random byte and phase %0d",i));
            take();
        end
        loop_en=1;
        for(i=0;i<17;i=i+1) send(i[7:0]);
        check(!tx_ready,"TX backpressure with 16 queued and one active");
        good=1;
        for(i=0;i<17;i=i+1) begin
            while(!rx_valid) @(negedge clk);
            good=good && rx_data==i[7:0] && !frame_error;
            take();
        end
        check(good && tx_ready && drops==1,"TX order through FIFO wrap");
        finish_tests();
    end
endmodule
