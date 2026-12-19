`timescale 1ns/1ps
// Two independently usable endpoints. External wiring decides whether they share a bus.
module spi #(parameter integer WIDTH=8, DIV=4, MODE=0)(
    input wire clk, rst_n, start, miso, slave_cs_n, slave_sclk, slave_mosi,
    input wire [WIDTH-1:0] tx_data, slave_tx,
    output wire busy, done, cs_n, sclk, mosi, slave_miso, miso_oe, slave_done,
    output wire [WIDTH-1:0] rx_data, slave_rx
);
    spi_master #(.WIDTH(WIDTH),.DIV(DIV),.MODE(MODE)) master(
        .clk(clk),.rst_n(rst_n),.start(start),.miso(miso),.tx_data(tx_data),
        .busy(busy),.done(done),.cs_n(cs_n),.sclk(sclk),.mosi(mosi),.rx_data(rx_data));
    spi_slave #(.WIDTH(WIDTH),.MODE(MODE)) slave(
        .clk(clk),.rst_n(rst_n),.cs_n(slave_cs_n),.sclk(slave_sclk),
        .mosi(slave_mosi),.tx_data(slave_tx),.rx_data(slave_rx),
        .miso(slave_miso),.miso_oe(miso_oe),.done(slave_done));
endmodule
