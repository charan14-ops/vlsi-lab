`timescale 1ns/1ps
module crc #(parameter integer WIDTH=16) (
    input wire clk, rst_n, clear, valid,
    input wire [7:0] data,
    output wire [WIDTH-1:0] crc_out
);
    // Fold one whole byte into the running remainder each accepted cycle.
    reg [WIDTH-1:0] state, folded;
    integer bit_index;
    generate
        if (WIDTH == 16) begin : ccitt_false
            always @* begin
                folded = state ^ {data, 8'b0};
                for (bit_index=0; bit_index<8; bit_index=bit_index+1)
                    folded = (folded << 1) ^ (folded[15] ? 16'h1021 : 16'b0);
            end
            assign crc_out = state;
        end else if (WIDTH == 32) begin : iso_hdlc
            always @* begin
                folded = state ^ {24'b0, data};
                for (bit_index=0; bit_index<8; bit_index=bit_index+1)
                    folded = (folded >> 1) ^ (folded[0] ? 32'hedb88320 : 32'b0);
            end
            assign crc_out = ~state;
        end else begin : invalid_width
            initial $fatal(1,"WIDTH must be 16 or 32");
        end
    endgenerate
    always @(posedge clk or negedge rst_n)
        if (!rst_n) state <= {WIDTH{1'b1}};
        else if (clear) state <= {WIDTH{1'b1}};
        else if (valid) state <= folded;
endmodule
