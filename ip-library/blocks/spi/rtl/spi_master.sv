`timescale 1ns/1ps
module spi_master #(parameter integer WIDTH=8, DIV=4, MODE=0)(
    input wire clk, rst_n, start, miso,
    input wire [WIDTH-1:0] tx_data,
    output reg busy, done, cs_n, sclk, mosi,
    output reg [WIDTH-1:0] rx_data
);
    localparam integer D=$clog2(DIV), B=$clog2(WIDTH);
    localparam bit CPOL=MODE[1], CPHA=MODE[0];
    localparam [D-1:0] LAST=D'(DIV-1);
    reg [D-1:0] timer;
    reg [B-1:0] idx;
    reg [WIDTH-1:0] word_out, word_in;
    reg ending;
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            busy<=0; done<=0; cs_n<=1; sclk<=CPOL; mosi<=0;
            timer<=0; idx<=0; ending<=0; word_in<=0; word_out<=0; rx_data<=0;
        end else begin
            done<=0;
            if (!busy) begin
                if (start) begin
                    busy<=1; cs_n<=0; timer<=LAST; idx<=B'(WIDTH-1);
                    word_out<=tx_data;
                    mosi<=CPHA ? 1'b0 : tx_data[WIDTH-1];
                end
            end else if (timer!=0) timer<=timer-1'b1;
            else if (ending) begin
                busy<=0; cs_n<=1; done<=1; ending<=0;
                rx_data<=word_in;
            end else begin
                timer<=LAST;
                sclk<=~sclk;
                if (sclk==CPOL) begin
                    if (CPHA) mosi<=word_out[idx];
                    else word_in[idx]<=miso;
                end else begin
                    if (CPHA) word_in[idx]<=miso;
                    if (idx==0) ending<=1;
                    else begin
                        idx<=idx-1'b1;
                        if (!CPHA) mosi<=word_out[idx-1'b1];
                    end
                end
            end
        end
    end
endmodule
