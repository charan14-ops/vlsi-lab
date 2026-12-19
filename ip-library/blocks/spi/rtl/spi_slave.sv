`timescale 1ns/1ps
// Oversampled peripheral. Keep SCLK at or below clk/8.
module spi_slave #(parameter integer WIDTH=8, MODE=0)(
    input wire clk, rst_n, cs_n, sclk, mosi,
    input wire [WIDTH-1:0] tx_data,
    output wire miso_oe,
    output reg miso, done,
    output reg [WIDTH-1:0] rx_data
);
    localparam integer B=$clog2(WIDTH);
    localparam bit CPOL=MODE[1], CPHA=MODE[0];
    (* ASYNC_REG="TRUE" *) reg [1:0] ss, sc, sd;
    reg prev, selected, complete;
    reg [B-1:0] idx;
    reg [WIDTH-1:0] word_out;
    reg [WIDTH-1:1] partial;
    assign miso_oe=rst_n && !cs_n && selected;

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            ss<=3; sc<={2{CPOL}}; sd<=0;
        end else begin
            ss<={ss[0],cs_n}; sc<={sc[0],sclk}; sd<={sd[0],mosi};
        end
    end
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            prev<=CPOL; selected<=0; complete<=0; miso<=0; done<=0;
            idx<=0; word_out<=0; partial<=0; rx_data<=0;
        end else begin
            prev<=sc[1]; done<=0;
            if (ss[1]) selected<=0;
            else if (!selected) begin
                selected<=1; complete<=0; idx<=B'(WIDTH-1);
                word_out<=tx_data;
                miso<=CPHA ? 1'b0 : tx_data[WIDTH-1];
            end else if (!complete && prev!=sc[1]) begin
                if ((sc[1]!=CPOL) != CPHA) begin
                    if (idx==0) begin
                        rx_data<={partial,sd[1]}; done<=1; complete<=1;
                    end else begin
                        partial[idx]<=sd[1]; idx<=idx-1'b1;
                    end
                end else miso<=word_out[idx];
            end
        end
    end
endmodule
