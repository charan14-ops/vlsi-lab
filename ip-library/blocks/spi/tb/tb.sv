`timescale 1ns/1ps
module tb;
    reg clk=0,rst_n=1,start=0,abort_cs=0;
    always #5 clk=~clk;
    reg [7:0] tx_data=0, slave_tx=0;
    wire [3:0] busy,done,cs_n,sclk,mosi,slave_miso,miso_oe,slave_done;
    wire [7:0] rx_data [0:3], slave_rx [0:3];
    for(genvar g=0;g<4;g=g+1) begin: modes
        spi #(.MODE(g)) dut(.clk(clk),.rst_n(rst_n),.start(start),.tx_data(tx_data),
            .slave_tx(slave_tx),.slave_cs_n(cs_n[g]|abort_cs),.slave_sclk(sclk[g]),
            .slave_mosi(mosi[g]),.miso(slave_miso[g]),.mosi(mosi[g]),.sclk(sclk[g]),
            .cs_n(cs_n[g]),.busy(busy[g]),.done(done[g]),.rx_data(rx_data[g]),
            .slave_miso(slave_miso[g]),.miso_oe(miso_oe[g]),.slave_rx(slave_rx[g]),
            .slave_done(slave_done[g]));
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

    integer i,j,k;
    reg [31:0] seed=32'h518;
    reg [3:0] seen, prev;
    reg ok;
    task automatic exchange(input [7:0] a,input [7:0] b,input string label_text);
        begin
            @(negedge clk); tx_data=a; slave_tx=b; start=1;
            @(negedge clk); start=0;
            seen=0;prev=sclk;
            ok=busy===15 && cs_n===0 && sclk===12;
            for(j=1;j<=68;j=j+1) begin
                @(negedge clk);
                if (j==8) start=1;
                if (j==9) start=0;
                if (j<=64 && j%4==0) begin
                    ok=ok && (sclk===~prev);
                    for(k=0;k<4;k=k+1) begin
                        if (((j/4)%2==1) != k[0]) begin
                            ok=ok && miso_oe[k] && mosi[k]===a[7-(j-1)/8] &&
                               slave_miso[k]===b[7-(j-1)/8];
                        end
                    end
                end else ok=ok && sclk===prev;
                if(j<68) ok=ok && busy===15 && done===0 && cs_n===0;
                ok=ok && ((seen & slave_done)===0);
                seen=seen|slave_done; prev=sclk;
            end
            for(k=0;k<4;k=k+1) ok=ok && rx_data[k]===b && slave_rx[k]===a;
            ok=ok && seen===15 && done===15 && busy===0 && cs_n===15 && miso_oe===0;
            repeat(4) @(negedge clk);
            check(ok && done===0,label_text);
        end
    endtask
    initial begin
        #1 rst_n=0; #21;
        check(sclk===12 && cs_n===15 && miso_oe===0,"reset polarity and output disable");
        rst_n=1;
        if($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd"); $dumpvars(1,modes[0].dut);
        end
        exchange(8'ha5,8'h3c,"A5 and 3C all four modes");
        if($test$plusargs("wave")) $dumpoff;
        exchange(0,255,"zeros versus ones");
        exchange(128,1,"first and last bits");
        @(negedge clk); start=1;
        @(negedge clk); start=0;
        repeat(12) @(negedge clk);
        abort_cs=1; seen=0;
        repeat(62) begin @(negedge clk);seen=seen|slave_done;end
        check(seen===0 && miso_oe===0,"early deselect cancels slave");
        abort_cs=0;
        for(i=0;i<48;i=i+1) begin
            seed=seed*32'd1664525+32'd1013904223;
            exchange(seed[31:24],seed[15:8],$sformatf("random full duplex %0d",i));
        end
        finish_tests();
    end
endmodule
