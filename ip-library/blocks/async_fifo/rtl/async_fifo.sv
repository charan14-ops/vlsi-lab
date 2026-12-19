`timescale 1ns/1ps
// DEPTH must be a power of two >= 2. Reset both domains together.
module async_fifo #(
    parameter integer WIDTH = 8,
    parameter integer DEPTH = 16
)(
    input wire wclk, wrst_n, push,
    input wire [WIDTH-1:0] din,
    output reg full,
    input wire rclk, rrst_n, pop,
    output reg [WIDTH-1:0] dout,
    output reg empty
);
    localparam integer A = $clog2(DEPTH);
    localparam [A:0] WRAP = {2'b11, {(A-1){1'b0}}};
    reg [WIDTH-1:0] mem [0:DEPTH-1];
    reg [A:0] wb, rb, wg, rg;
    (* ASYNC_REG = "TRUE" *) reg [A:0] rg_meta, rg_sync;
    (* ASYNC_REG = "TRUE" *) reg [A:0] wg_meta, wg_sync;

    wire write_ok = push && !full;
    wire read_ok = pop && !empty;
    wire [A:0] wb_next = wb + {{A{1'b0}},write_ok};
    wire [A:0] rb_next = rb + {{A{1'b0}},read_ok};
    wire [A:0] wg_next = wb_next ^ (wb_next >> 1);
    wire [A:0] rg_next = rb_next ^ (rb_next >> 1);

    always @(posedge wclk)
        if (write_ok) mem[wb[A-1:0]] <= din;

    always @(posedge wclk or negedge wrst_n)
        if (!wrst_n) begin
            {wb,wg,rg_meta,rg_sync} <= '0;
            full <= 0;
        end else begin
            rg_meta <= rg;
            rg_sync <= rg_meta;
            wb <= wb_next;
            wg <= wg_next;
            full <= (wg_next == (rg_sync ^ WRAP));
        end

    always @(posedge rclk or negedge rrst_n)
        if (!rrst_n) begin
            {rb,rg,wg_meta,wg_sync} <= '0;
            dout <= 0;
            empty <= 1;
        end else begin
            wg_meta <= wg;
            wg_sync <= wg_meta;
            rb <= rb_next;
            rg <= rg_next;
            empty <= (rg_next == wg_sync);
            if (read_ok) dout <= mem[rb[A-1:0]];
        end
endmodule
