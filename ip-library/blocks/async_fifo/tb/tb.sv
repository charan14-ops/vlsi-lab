`timescale 1ns/1ps
module tb;
    reg wclk=0, rclk=0, wrst_n=1, rrst_n=1, push=0, pop=0;
    reg [7:0] din=0;
    wire full,empty;
    wire [7:0] dout;
    integer wh=3,rh=5,i,phase;
    always #(wh) wclk=~wclk;
    always #(rh) rclk=~rclk;
    async_fifo dut(.*);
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

    function automatic bit valid_gray(input [4:0] delta);
        valid_gray = (delta & (delta - 5'd1)) === 5'd0;
    endfunction
    reg [7:0] reference [0:8191];
    integer written=0, consumed=0, mismatches=0, errors=0;
    reg [4:0] prev_w=0,prev_r=0;
    reg [7:0] expected=0;
    reg [31:0] ws=32'haf01,rs=32'hca12;
    always @(posedge wclk) if(wrst_n) begin
        if(push && !full) begin
            if(written-consumed>=16) errors=errors+1;
            reference[written]=din;
            written=written+1;
        end
        #1;
        if(!valid_gray(dut.wg ^ prev_w)) errors=errors+1;
        prev_w=dut.wg;
    end
    always @(posedge rclk) if(rrst_n) begin
        if(pop && !empty) begin
            if(consumed>=written) mismatches=mismatches+1;
            expected=reference[consumed];
            consumed=consumed+1;
        end
        #1;
        if(dout!==expected || !valid_gray(dut.rg ^ prev_r)) mismatches=mismatches+1;
        prev_r=dut.rg;
    end
    initial begin
        #1; wrst_n=0; rrst_n=0;
        #1; check({full,empty,dout}===10'h100,"reset");
        @(negedge wclk); wrst_n=1;
        @(negedge rclk); rrst_n=1; pop=1;
        repeat(3) @(negedge rclk);
        pop=0;
        check(empty && consumed==0 && dout==0,"reject underflow");
        if($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd"); $dumpvars(0,dut);
        end
        for(i=0;i<18;i=i+1) begin
            @(negedge wclk); push=1; din=i[7:0];
        end
        @(negedge wclk); push=0;
        check(full && written==16 && !empty,"capacity and overflow");
        @(negedge rclk); pop=1;
        @(negedge rclk);
        check(full && consumed==1,"delayed full release");
        repeat(17) @(negedge rclk);
        pop=0;
        check(empty && !full && consumed==16 && dout==15,"drain and hold");
        if($test$plusargs("wave")) $dumpoff;
        for(phase=0;phase<6;phase=phase+1) begin
            wh=2+((phase*7+1)%5);
            rh=2+((phase*3+3)%5);
            if(phase==5) begin wh=4; rh=4; end
            fork
                begin
                    repeat(600) begin
                        @(negedge wclk);
                        ws=ws*32'd1664525+32'd1013904223;
                        push=ws[31]; din=ws[19:12];
                    end
                    @(negedge wclk);push=0;
                end
                begin
                    repeat(600) begin
                        @(negedge rclk);
                        rs=rs*32'd22695477+1;
                        pop=rs[29];
                    end
                    @(negedge rclk);pop=0;
                end
            join
            repeat(5) @(negedge rclk);
            pop=1; repeat(22) @(negedge rclk);pop=0;
            $display("accepted=%0d read=%0d write_errors=%0d read_errors=%0d",written,consumed,errors,mismatches);
            check(consumed==written && empty && mismatches==0 && errors==0,
                  $sformatf("concurrent wrap phase %0d",phase));
        end
        check(consumed>500 && errors==0 && mismatches==0,"scoreboard and Gray transitions");
        wrst_n=0;rrst_n=0;
        #1;check(empty && !full && dout==0,"coordinated flush");
        finish_tests();
    end
endmodule
