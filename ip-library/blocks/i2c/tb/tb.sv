`timescale 1ns/1ps
module tb;
    reg clk=0,rst_n=1,start=0,read=0;
    reg [6:0] addr=0;
    reg [7:0] wdata=0;
    reg hold_clock=0,pull_data=0;
    wire scl_low,sda_low,busy,done,nack;
    wire [7:0] rdata;
    wire scl_i=!(scl_low||hold_clock);
    wire sda_i=!(sda_low||pull_data);
    always #5 clk=~clk;
    i2c #(.DIV(4)) dut(.*);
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

    integer starts=0,stops=0,i;
    always @(negedge sda_i) if(rst_n && scl_i) starts=starts+1;
    always @(posedge sda_i) if(rst_n && scl_i) stops=stops+1;
    reg [31:0] seed=32'h12c;
    task automatic transaction(input [6:0] address,input bit rd,input [7:0] value,
            input bit reject_addr,input bit reject_data,input bit stretch,input string label_text);
        integer j,old_start,old_stop;
        reg [7:0] observed;
        reg ok;
        begin
            old_start=starts;old_stop=stops;
            @(negedge clk);
            addr=address;read=rd;wdata=value;start=1;
            @(negedge clk);
            start=0;addr=0;read=0;wdata=0;
            ok=busy && !done;
            @(negedge sda_i); ok=ok && scl_i;
            @(negedge scl_i);
            for(j=7;j>=0;j=j-1) begin
                if(j==4 && stretch) begin
                    #2;hold_clock=1;
                    repeat(24) @(negedge clk);
                    ok=ok && !scl_i && !scl_low && busy && !done;
                    hold_clock=0;
                end
                // Releasing our own stretch can raise SCL in this same time slot.
                wait(scl_i); #1; observed[j]=sda_i;
                @(negedge scl_i);
            end
            ok=ok && observed==={address,rd};
            #2;pull_data=!reject_addr;
            @(posedge scl_i);ok=ok && !sda_low;
            @(negedge scl_i);#2;pull_data=0;
            if(!reject_addr) begin
                for(j=7;j>=0;j=j-1) begin
                    if(rd) pull_data=!value[j];
                    @(posedge scl_i);observed[j]=sda_i;
                    if(rd) ok=ok && !sda_low;
                    @(negedge scl_i);#2;
                end
                ok=ok && observed===value;
                pull_data=!rd && !reject_data;
                @(posedge scl_i);
                ok=ok && !sda_low && (!rd || sda_i);
                @(negedge scl_i);#2;pull_data=0;
            end
            @(posedge scl_i);ok=ok && !sda_i;
            @(posedge sda_i);ok=ok && scl_i;
            @(posedge done);@(negedge clk);
            ok=ok && !busy && scl_i && sda_i && !scl_low && !sda_low &&
                starts==old_start+1 && stops==old_stop+1 &&
                nack==(reject_addr || (!rd && reject_data));
            if(rd && !reject_addr) ok=ok && rdata===value;
            @(negedge clk);check(ok && !done,label_text);
        end
    endtask
    initial begin
        #1 rst_n=0;#23;
        check(sda_i && scl_i && !busy && !done,"reset releases wires");
        rst_n=1;
        if($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");$dumpvars(1,dut);
        end
        transaction(7'h50,0,8'ha5,0,0,0,"write A5 to address 50");
        if($test$plusargs("wave")) $dumpoff;
        transaction(7'h21,1,8'h3c,0,0,0,"read 3C and terminate with NACK");
        transaction(7'h50,0,0,1,0,0,"address NACK stops early");
        transaction(7'h50,0,255,0,1,0,"data NACK");
        transaction(7'h1a,1,8'h81,0,0,1,"stretch then read");
        transaction(7'h1a,0,8'h7e,0,0,1,"stretch then write");
        for(i=0;i<40;i=i+1) begin
            seed=seed*32'd1664525+32'd1013904223;
            transaction(seed[30:24],seed[12],seed[23:16],&seed[9:8],&seed[7:6],
                        seed[4],$sformatf("seeded bus transaction %0d",i));
        end
        finish_tests();
    end
endmodule
