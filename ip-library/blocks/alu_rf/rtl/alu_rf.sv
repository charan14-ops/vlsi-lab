`timescale 1ns/1ps
module alu_rf #(parameter integer WIDTH=32) (
    input wire clk, rst_n, we,
    input wire [3:0] ra, rb, wa,
    input wire [WIDTH-1:0] wd,
    input wire [2:0] op,
    output wire [WIDTH-1:0] a, b,
    output reg [WIDTH-1:0] result,
    output wire zero, negative,
    output reg carry, overflow
);
    localparam integer MSB=WIDTH-1;
    reg [WIDTH-1:0] bank [1:15];
    integer i;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin
            for (i=1; i<=15; i=i+1) bank[i] <= 0;
        end else if (we && wa != 0) bank[wa] <= wd;

    assign a = ra == 0 ? 0 : bank[ra];
    assign b = rb == 0 ? 0 : bank[rb];
    assign zero = result == 0;
    assign negative = result[MSB];
    always @* begin
        carry = 0;
        overflow = 0;
        case (op)
            0: begin
                {carry,result} = {1'b0,a} + {1'b0,b};
                overflow = (a[MSB] == b[MSB]) && (result[MSB] != a[MSB]);
            end
            1: begin
                // Subtraction carry means no borrow.
                {carry,result} = {1'b0,a} + {1'b0,~b} + 1'b1;
                overflow = (a[MSB] != b[MSB]) && (result[MSB] != a[MSB]);
            end
            2: result = a & b;
            3: result = a | b;
            4: result = a ^ b;
            5: result = a << b[$clog2(WIDTH)-1:0];
            6: result = a >> b[$clog2(WIDTH)-1:0];
            default: result = {{MSB{1'b0}},$signed(a) < $signed(b)};
        endcase
    end
endmodule
