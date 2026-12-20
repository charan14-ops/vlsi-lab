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
    reg psel=0, penable=0, pwrite=0;
    reg [7:0] paddr=0, gpio_i=8'h3c;
    reg [31:0] pwdata=0;
    wire [31:0] prdata;
    wire pready, pslverr, tx, pwm, irq;
    wire rx=tx;
    wire [7:0] gpio_o;
    soc #(.CLK_HZ(100000000),.BAUD(5000000)) dut(.*);
    reg [7:0] mirror=0;
    integer k=0;
    // Called on falling edges. Sample the access response before state updates.
    task automatic bus(input bit write_en,input [7:0] addr,input [31:0] data,
                       input bit fault,input [31:0] expected);
        reg [7:0] old_gpio;
        begin
            old_gpio=gpio_o;
            psel=1; penable=0; pwrite=write_en; paddr=addr; pwdata=data;
            #1;
            if ({pready,pslverr}!==0) $fatal(1,"setup response");
            @(negedge clk);
            if (gpio_o!==old_gpio) $fatal(1,"early GPIO write");
            penable=1;
            @(posedge clk);
            if ({pready,pslverr}!=={1'b1,fault})
                $fatal(1,"response addr=%h error=%b expected=%b",addr,pslverr,fault);
            if (!write_en && prdata!==expected)
                $fatal(1,"read addr=%h got=%h expected=%h",addr,prdata,expected);
            @(negedge clk);
            psel=0; penable=0;
        end
    endtask
    initial #100000 $fatal(1,"timeout");
    initial begin
        if ($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(0,clk,rst_n,psel,penable,pwrite,paddr,pwdata,prdata,pready,pslverr,tx,gpio_o,pwm,irq);
        end
        repeat (2) @(negedge clk);
        rst_n=1;
        check(tx && !irq && !pwm && gpio_o==0,"idle after reset");
        bus(1,0,32'h41,0,0);
        bus(1,8'h10,32'ha5,0,0);
        check(gpio_o==8'ha5 && !tx,"GPIO write while UART sends A");
        bus(0,8'h10,0,0,32'ha5);
        bus(0,8'h14,0,0,32'h3c);
        bus(0,8'h00,0,1,0);
        bus(0,8'h04,0,0,1);
        check(gpio_i==8'h3c,"GPIO input and empty UART rejection");
        if ($test$plusargs("wave")) $dumpoff;
        bus(1,8'h20,4,0,0);
        bus(1,8'h24,2,0,0);
        bus(1,8'h28,1,0,0);
        repeat (6) begin
            @(negedge clk);
            if (pwm!==(k%4<2)) $fatal(1,"PWM phase");
            k=k+1;
        end
        check(irq,"timer raises interrupt during serial frame");
        bus(1,8'h28,0,0,0);
        bus(1,8'h2c,0,0,0);
        bus(0,8'h2c,0,0,1);
        check(irq && !pwm,"pending survives disable and zero write");
        bus(1,8'h2c,1,0,0);
        check(!irq,"write one clears pending");
        bus(1,8'h14,255,1,0);
        bus(1,8'h04,0,1,0);
        bus(1,8'h11,0,1,0);
        bus(0,8'hfc,0,1,0);
        check(gpio_o==8'ha5,"illegal and read-only accesses have no effect");
        repeat (210) @(negedge clk);
        bus(0,4,0,0,3);
        bus(0,0,0,0,32'h41);
        bus(0,0,0,1,0);
        check(tx,"single loopback byte consumed once");
        mirror=gpio_o;
        for (n=0;n<32;n=n+1) begin
            repeat (8) begin
                advance();
                case(seed[1:0])
                    0: begin bus(1,8'h10,seed,0,0); mirror=seed[7:0]; end
                    1: bus(0,8'h10,0,0,{24'b0,mirror});
                    2: begin gpio_i=seed[15:8]; bus(0,8'h14,0,0,{24'b0,gpio_i}); end
                    3: bus(seed[2],{1'b1,seed[9:3]},seed,1,0);
                endcase
                if (gpio_o!==mirror) $fatal(1,"GPIO scoreboard");
            end
            check(gpio_o===mirror,$sformatf("back-to-back group %0d",n));
        end
        for (n=0;n<17;n=n+1) bus(1,0,n,0,0);
        bus(1,0,32'hff,1,0);
        bus(0,4,0,0,0);
        check(!dut.tx_ready,"full TX queue rejects extra byte");
        rst_n=0; #1;
        check(tx && !irq && !pwm && gpio_o==0,"reset flush during transfer");
        $display("SUMMARY pass=%0d fail=%0d",pass,fail);
        if (fail!=0) $fatal(1,"verification failed");
        $finish;
    end
endmodule
