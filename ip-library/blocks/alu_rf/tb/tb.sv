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
    reg we=0;
    reg [3:0] ra=0, rb=0, wa=0;
    reg [31:0] wd=0;
    reg [2:0] op=0;
    wire [31:0] a,b,result;
    wire zero,negative,carry,overflow;
    alu_rf dut(.*);
    reg [31:0] model [0:15];
    reg [31:0] payload;
    task automatic step(input bit write_en, input [3:0] dst, input [31:0] value,
                        input [3:0] left, right, input [2:0] code);
        reg [31:0] x,y,z;
        reg signed [32:0] wide;
        reg c,v;
        begin
            we=write_en; wa=dst; wd=value; ra=left; rb=right; op=code;
            #1;
            if (a!==model[left] || b!==model[right]) $fatal(1,"early write");
            @(negedge clk);
            if (write_en && dst!=0) model[dst]=value;
            x=model[left]; y=model[right]; c=0; v=0;
            case (code)
                0,1: begin
                    wide=code==0 ? $signed({x[31],x})+$signed({y[31],y})
                                 : $signed({x[31],x})-$signed({y[31],y});
                    z=wide[31:0];
                    v=wide[32]!=wide[31];
                    c=code==0 ? z<x : x>=y;
                end
                2: z=x&y;
                3: z=x|y;
                4: z=x^y;
                5: z=x << (y%32);
                6: z=x >> (y%32);
                default: z={31'b0,(x^32'h80000000)<(y^32'h80000000)};
            endcase
            if ({a,b,result,carry,overflow,negative,zero} !== {x,y,z,c,v,z[31],z==0})
                $fatal(1,"op %d operands %h %h got %h expected %h at %0t",code,x,y,result,z,$time);
        end
    endtask
    initial #150000 $fatal(1,"timeout");
    initial begin
        if ($test$plusargs("wave")) begin
            $dumpfile("build/window.vcd");
            $dumpvars(0,clk,rst_n,we,wa,wd,ra,rb,a,b,op,result,carry,overflow,negative,zero);
        end
        repeat (2) @(negedge clk);
        rst_n=1;
        for (n=0;n<16;n=n+1) model[n]=0;
        step(1,0,'1,0,0,0);
        check(zero && a==0,"constant register zero");
        step(1,1,32'h7fffffff,1,2,0);
        step(1,2,1,1,2,0);
        check(overflow && negative && !carry,"signed addition limit");
        step(1,1,32'h80000000,1,2,1);
        check(overflow && !negative && carry,"signed subtraction limit");
        step(0,1,0,1,2,7);
        check(result==1,"signed less than and disabled write");
        step(1,1,'1,1,2,0);
        check(carry && zero && !overflow,"unsigned wrap");
        step(0,0,0,0,2,1);
        check(!carry && negative,"unsigned borrow");
        step(1,2,31,1,2,6);
        check(result==1,"logical right by 31");
        step(1,2,32,1,2,5);
        check(result=='1,"masked shift count");
        if ($test$plusargs("wave")) $dumpoff;
        for (n=0;n<64;n=n+1) begin
            repeat (32) begin
                advance(); payload=seed;
                advance();
                step(seed[15],seed[14:11],payload,seed[10:7],seed[6:3],seed[2:0]);
            end
            check(a===model[ra] && b===model[rb],$sformatf("random instruction group %0d",n));
        end
        $display("SUMMARY pass=%0d fail=%0d",pass,fail);
        if (fail!=0) $fatal(1,"verification failed");
        $finish;
    end
endmodule
