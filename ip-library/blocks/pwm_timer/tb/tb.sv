`timescale 1ns/1ps
module tb;
    reg clk = 0, rst_n = 1, enable = 0;
    reg [15:0] period = 0, duty = 0;
    wire pwm, tick;
    pwm_timer dut (.*);
    always #5 clk = ~clk;
    integer passed = 0, failed = 0;
    integer i;
    reg [31:0] state = 32'h1a2b3c4d;

    task automatic check(input bit ok, input string label);
        if (ok) begin
            $display("[PASS] %s", label);
            passed = passed + 1;
        end else begin
            $display("[FAIL] %s", label);
            failed = failed + 1;
        end
    endtask

    task automatic cycle;
        @(posedge clk);
        #1;
    endtask

    task automatic measure(input integer p, input integer d, input string label);
        integer n;
        bit ok;
        begin
            enable = 0;
            cycle();
            enable = 1;
            period = p[15:0];
            duty = d[15:0];
            ok = 1;
            for (n = 0; n <= 2*p; n = n + 1) begin
                cycle();
                if (p == 0)
                    ok = ok && ({tick,pwm} === 2'b00);
                else
                    ok = ok && (pwm === ((n % p) < d)) &&
                         (tick === ((n != 0) && ((n % p) == 0)));
            end
            check(ok, label);
        end
    endtask

    initial begin
        #1 rst_n = 0;
        #1 check({tick,pwm} === 2'b00, "asynchronous reset");
        cycle();
        rst_n = 1;
        if ($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(0, dut);
        end
        measure(4, 2, "half duty");
        if ($test$plusargs("wave")) $dumpoff;
        period = 2;
        duty = 0;
        cycle();
        check(pwm === 1 && tick === 0, "retain active duty mid period");
        repeat (3) cycle();
        check({tick,pwm} === 2'b10, "update on rollover");
        enable = 0;
        cycle();
        check({tick,pwm} === 2'b00, "disable");
        measure(0, 5, "zero period");
        measure(1, 1, "unit period");
        measure(7, 0, "zero duty");
        measure(7, 7, "full duty");
        measure(7, 9, "saturation");
        for (i = 0; i < 64; i = i + 1) begin
            state = state * 32'd1664525 + 32'd1013904223;
            measure((state >> 16) % 96, (state >> 8) % 105, $sformatf("seed 1a2b3c4d case %0d", i));
        end
        $display("SUMMARY pass=%0d fail=%0d", passed, failed);
        if (failed != 0) $fatal(1, "PWM mismatch");
        $finish;
    end
    initial #1000000 $fatal(1, "timeout");
endmodule
