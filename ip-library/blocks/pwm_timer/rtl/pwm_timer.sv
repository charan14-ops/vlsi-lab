`timescale 1ns/1ps
module pwm_timer #(
    parameter integer WIDTH = 16
) (
    input wire clk, rst_n, enable,
    input wire [WIDTH-1:0] period, duty,
    output wire pwm,
    output reg tick
);
    reg [WIDTH-1:0] count, active_period, active_duty;
    assign pwm = (count < active_duty) && (active_period != 0);

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            count <= 0;
            active_period <= 0;
            active_duty <= 0;
            tick <= 0;
        end else if (!enable) begin
            count <= 0;
            active_period <= 0;
            active_duty <= 0;
            tick <= 0;
        end else if (active_period == 0 || count == active_period - 1'b1) begin
            tick <= (active_period != 0);
            count <= 0;
            active_period <= period;
            active_duty <= duty;
        end else begin
            count <= count + 1'b1;
            tick <= 0;
        end
    end
endmodule
