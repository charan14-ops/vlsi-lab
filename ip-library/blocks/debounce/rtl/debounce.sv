`timescale 1ns/1ps
module debounce #(parameter integer STABLE=8) (
    input wire clk, rst_n, raw,
    output wire synced,
    output reg clean, rise
);
    localparam integer CW = STABLE <= 1 ? 1 : $clog2(STABLE);
    localparam [CW-1:0] LAST = CW'(STABLE-1);
    (* ASYNC_REG = "TRUE" *) reg [1:0] sync_pipe;
    reg [CW-1:0] count;
    assign synced = sync_pipe[1];
    always @(posedge clk or negedge rst_n)
        if (!rst_n) sync_pipe <= 0;
        else sync_pipe <= {sync_pipe[0],raw};

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            count <= 0;
            clean <= 0;
            rise <= 0;
        end else begin
            rise <= 0;
            if (synced == clean) count <= 0;
            else if (count == LAST) begin
                clean <= synced;
                rise <= synced;
                count <= 0;
            end else count <= count + 1'b1;
        end
    end
endmodule
