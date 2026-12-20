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
    reg raw=0;
    wire synced,clean,rise,s1,c1,r1;
    debounce dut(.*);
    debounce #(.STABLE(1)) fast(clk,rst_n,raw,s1,c1,r1);
    reg [9:0] history=0;
    reg expected=0, pulse, fast_pulse;
    // Sliding window scoreboard including both synchronizer stages.
    task automatic sample(input bit level);
        begin
            raw=level;
            @(negedge clk);
            fast_pulse=history[1] && !history[2];
            history={history[8:0],level};
            pulse=(&history[9:2]) && !expected;
            if (&history[9:2]) expected=1;
            if (~|history[9:2]) expected=0;
            if ({synced,clean,rise,s1,c1,r1} !==
                {history[1],expected,pulse,history[1],history[2],fast_pulse})
                $fatal(1,"window mismatch at %0t history %b",$time,history);
        end
    endtask
    initial #150000 $fatal(1,"timeout");
    initial begin
        if ($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(0,clk,rst_n,raw,synced,clean,rise);
        end
        repeat (2) @(negedge clk);
        rst_n=1;
        check({synced,clean,rise}===0,"reset low");
        repeat (7) sample(1);
        repeat (3) sample(0);
        check(!clean,"seven samples rejected");
        repeat (9) sample(1);
        check(!clean,"synchronizer delay");
        sample(1);
        check(clean && rise,"eighth qualified sample");
        sample(1);
        check(clean && !rise,"held high without retrigger");
        repeat (7) sample(0);
        repeat (3) sample(1);
        check(clean,"short release rejected");
        repeat (10) sample(0);
        check(!clean && !rise,"release has no rising pulse");
        if ($test$plusargs("wave")) $dumpoff;
        for (n=0;n<48;n=n+1) begin
            repeat (16) begin
                advance();
                repeat (1+int'(seed[3:0])) sample(seed[4]);
            end
            check(clean===expected,$sformatf("bounce train %0d",n));
        end
        $display("SUMMARY pass=%0d fail=%0d",pass,fail);
        if (fail!=0) $fatal(1,"verification failed");
        $finish;
    end
endmodule
