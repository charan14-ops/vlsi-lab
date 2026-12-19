`timescale 1ns/1ps
module tb;
    reg clk = 0, rst_n = 1, enable = 0;
    reg [15:0] period = 0, duty = 0;
    wire pwm, tick;
    pwm_timer dut (.*);
    wire p1, t1, p4, t4, p8, t8;
    pwm_timer #(.WIDTH(1)) one(clk, rst_n, enable, period[0], duty[0], p1, t1);
    pwm_timer #(.WIDTH(4)) four(clk, rst_n, enable, period[3:0], duty[3:0], p4, t4);
    pwm_timer #(.WIDTH(8)) eight(clk, rst_n, enable, period[7:0], duty[7:0], p8, t8);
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
        measure(65535, 65534, "maximum period and one low cycle");
        // Probe the same waveform on independent counter widths.
        enable = 0;
        cycle();
        enable = 1;
        period = 255;
        duty = 7;
        cycle();
        check({p8,p4,p1,t8,t4,t1} === 6'b111000, "start widths 8 4 1");
        repeat (7) cycle();
        check({p8,p4,p1,t8,t4,t1} === 6'b001001, "narrow duty thresholds");
        repeat (8) cycle();
        check({p8,p4,p1,t8,t4,t1} === 6'b011011, "4 bit rollover at 15");
        repeat (240) cycle();
        check({p8,p4,p1,t8,t4,t1} === 6'b111111, "8 bit rollover at 255");
        #1 rst_n = 0;
        #1 check({pwm,tick,p8,p4,p1,t8,t4,t1} === 8'b0, "mid pulse asynchronous reset");
        cycle();
        rst_n = 1;
        period = 3;
        duty = 3;
        cycle();
        period = 0;
        repeat (2) cycle();
        check({pwm,tick} === 2'b10, "complete period before stop");
        cycle();
        check({pwm,tick} === 2'b01, "final tick when stopping");
        cycle();
        check({pwm,tick} === 2'b00, "idle after stop");
        period = 4;
        cycle();
        check({pwm,tick} === 2'b10, "resume without spurious tick");
        enable = 0;
        cycle();
        check({pwm,tick} === 2'b00, "interrupt active pulse");
        for (i = 0; i < 64; i = i + 1) begin
            state = state * 32'd1664525 + 32'd1013904223;
            measure((state >> 16) % 96, (state >> 8) % 105, $sformatf("seed 1a2b3c4d case %0d", i));
        end
        $display("SUMMARY pass=%0d fail=%0d", passed, failed);
        if (failed != 0) $fatal(1, "PWM mismatch");
        $finish;
    end
    initial #3000000 $fatal(1, "timeout");
endmodule
