`timescale 1ns/1ps
module tb;
    reg clk=0, rst_n=0;
    always #5 clk = ~clk;
    integer pass=0, fail=0, n;
    reg [31:0] seed=32'h20dec026;
    task automatic advance;
        begin
            seed = seed ^ (seed << 13);
            seed = seed ^ (seed >> 17);
            seed = seed ^ (seed << 5);
        end
    endtask
    task automatic check(input bit ok, input string label);
        if (ok) begin
            $display("[PASS] %s",label);
            pass=pass+1;
        end else begin
            $display("[FAIL] %s at %0t",label,$time);
            fail=fail+1;
        end
    endtask
    reg clear=0, valid=0;
    reg [7:0] data=0;
    wire [15:0] crc16;
    wire [31:0] crc32;
    crc c16(clk,rst_n,clear,valid,data,crc16);
    crc #(.WIDTH(32)) c32(clk,rst_n,clear,valid,data,crc32);
    reg [15:0] ref16='1;
    reg [31:0] ref32='1;
    // Serial reference injects one input bit at a time.
    task automatic step(input bit clr, en, input [7:0] d);
        integer k;
        reg f;
        begin
            clear=clr; valid=en; data=d;
            @(negedge clk);
            if (clr) begin ref16='1; ref32='1; end
            else if (en) for (k=0;k<8;k=k+1) begin
                f=ref16[15]^d[7-k];
                ref16={ref16[14:0],1'b0};
                if (f) ref16=ref16^16'h1021;
                f=ref32[0]^d[k];
                ref32={1'b0,ref32[31:1]};
                if (f) ref32=ref32^32'hedb88320;
            end
            if (crc16!==ref16 || crc32!==~ref32)
                $fatal(1,"reference mismatch at %0t byte %h",$time,d);
        end
    endtask
    initial #150000 $fatal(1,"timeout");
    initial begin
        if ($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(0,clk,rst_n,clear,valid,data,crc16,crc32);
        end
        repeat (2) @(negedge clk);
        rst_n=1;
        check(crc16===16'hffff && crc32===0,"empty message");
        for (n=1;n<=9;n=n+1) step(0,1,8'h30+n[7:0]);
        check(crc16===16'h29b1,"CCITT-FALSE check string");
        check(crc32===32'hcbf43926,"ISO-HDLC check string");
        step(0,0,8'hff);
        check(crc16===16'h29b1 && crc32===32'hcbf43926,"invalid byte ignored");
        step(1,1,8'hff);
        check(crc16===16'hffff && crc32===0,"clear beats valid");
        if ($test$plusargs("wave")) $dumpoff;
        for (n=0;n<32;n=n+1) begin
            step(1,0,0);
            repeat (40) begin
                advance();
                step(0,seed[8],seed[7:0]);
            end
            check(crc16===ref16 && crc32===~ref32,$sformatf("random stream %0d",n));
        end
        $display("SUMMARY pass=%0d fail=%0d",pass,fail);
        if (fail!=0) $fatal(1,"verification failed");
        $finish;
    end
endmodule
