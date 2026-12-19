`timescale 1ns/1ps
module uart #(
    parameter integer CLK_HZ=50000000,
    parameter integer BAUD=115200,
    parameter integer PARITY=0, // none, even, odd
    parameter integer DEPTH=16
)(
    input wire clk, rst_n,
    input wire [7:0] tx_data,
    input wire tx_valid,
    output wire tx_ready, tx,
    input wire rx,
    output wire [7:0] rx_data,
    output wire rx_valid,
    input wire rx_ready,
    output wire parity_error, frame_error,
    output reg overrun
);
    localparam integer DIV = (CLK_HZ + BAUD/2)/BAUD;
    localparam integer T = $clog2(DIV);
    localparam integer A = $clog2(DEPTH);
    localparam [T-1:0] RELOAD = T'(DIV-1);
    localparam [T-1:0] HALF = T'(DIV/2-1);

    reg [7:0] tx_fifo [0:DEPTH-1];
    reg [9:0] rx_fifo [0:DEPTH-1];
    reg [A:0] tw,tr,rw,rr;
    wire [7:0] head = tx_fifo[tr[A-1:0]];
    assign tx_ready = (tw-tr) != (A+1)'(DEPTH);
    assign rx_valid = rw != rr;
    wire dequeue = rx_ready && rx_valid;
    wire room = ((rw-rr) != (A+1)'(DEPTH)) || dequeue;
    assign {frame_error,parity_error,rx_data} = rx_valid ? rx_fifo[rr[A-1:0]] : 10'b0;

    reg [10:0] shift;
    reg [3:0] left;
    reg [T-1:0] tx_time;
    wire parity_bit = (^head) ^ (PARITY == 2);
    assign tx = shift[0];

    always @(posedge clk) begin
        if (tx_ready && tx_valid) tx_fifo[tw[A-1:0]] <= tx_data;
    end
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            tw <= 0;
            tr <= 0;
            shift <= '1;
            left <= 0;
            tx_time <= 0;
        end else begin
            if (tx_ready && tx_valid) tw <= tw + 1'b1;
            if (left == 0) begin
                if (tw != tr) begin
                    shift <= {1'b1, (PARITY == 0) ? 1'b1 : parity_bit, head, 1'b0};
                    tr <= tr + 1'b1;
                    left <= (PARITY == 0) ? 4'd10 : 4'd11;
                    tx_time <= RELOAD;
                end
            end else if (tx_time == 0) begin
                shift <= {1'b1,shift[10:1]};
                left <= left - 1'b1;
                tx_time <= RELOAD;
            end else tx_time <= tx_time - 1'b1;
        end
    end

    (* ASYNC_REG = "TRUE" *) reg rx_meta, rx_sync;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) {rx_sync,rx_meta} <= 2'b11;
        else {rx_sync,rx_meta} <= {rx_meta,rx};

    localparam [2:0] IDLE=0, START=1, DATA=2, PAR=3, STOP=4, RECOVER=5;
    reg [2:0] state, index;
    reg [7:0] data;
    reg [T-1:0] rx_time;
    reg bad_parity;
    wire capture = state == STOP && rx_time == 0;
    always @(posedge clk)
        if (capture && room) rx_fifo[rw[A-1:0]] <= {!rx_sync,bad_parity,data};

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            state <= IDLE;
            index <= 0;
            data <= 0;
            bad_parity <= 0;
            rx_time <= 0;
            rr <= 0;
            rw <= 0;
            overrun <= 0;
        end else begin
            if (dequeue) rr <= rr + 1'b1;
            if (capture && room) rw <= rw + 1'b1;
            overrun <= capture && !room;
            if (state == IDLE) begin
                if (!rx_sync) begin
                    state <= START;
                    rx_time <= HALF;
                end
            end else if (state == RECOVER) begin
                if (rx_sync) state <= IDLE;
            end else if (rx_time != 0) rx_time <= rx_time - 1'b1;
            else begin
                rx_time <= RELOAD;
                case (state)
                    START: begin
                        state <= rx_sync ? IDLE : DATA;
                        index <= 0;
                        bad_parity <= 0;
                    end
                    DATA: begin
                        data[index] <= rx_sync;
                        index <= index + 1'b1;
                        if (index == 7) state <= (PARITY == 0) ? STOP : PAR;
                    end
                    PAR: begin
                        bad_parity <= rx_sync != ((^data) ^ (PARITY == 2));
                        state <= STOP;
                    end
                    STOP: state <= rx_sync ? IDLE : RECOVER;
                    default: state <= IDLE;
                endcase
            end
        end
    end
endmodule
