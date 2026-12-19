`timescale 1ns/1ps
// Single controller, one 7-bit address and one byte per transaction.
// Drive an open-drain pad low for *_low=1 and release it otherwise.
module i2c #(parameter integer DIV=125)(
    input wire clk, rst_n, start, read,
    input wire [6:0] addr,
    input wire [7:0] wdata,
    input wire scl_i, sda_i,
    output reg scl_low, sda_low, busy, done, nack,
    output reg [7:0] rdata
);
    localparam integer D=$clog2(DIV);
    localparam [D-1:0] LAST=D'(DIV-1);
    localparam [3:0] IDLE=0, FREE=1, START=2, FALL=3, SETUP=4,
        RISE=5, SAMPLE=6, STOP_LOW=8, STOP_SETUP=9,
        STOP_WAIT=10, RELEASE=12;
    reg [3:0] state;
    reg [D-1:0] timer;
    reg [3:0] slot;
    reg [7:0] word_out, payload, received;
    reg address_phase, reading, missing;
    (* ASYNC_REG="TRUE" *) reg [1:0] scl_ff, sda_ff;
    wire receiving=reading && !address_phase;
    always @(posedge clk or negedge rst_n)
        if (!rst_n) begin
            scl_ff<=0; sda_ff<=0;
        end else begin
            scl_ff<={scl_ff[0],scl_i};
            sda_ff<={sda_ff[0],sda_i};
        end

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            state<=IDLE; timer<=0; busy<=0; done<=0; nack<=0;
            scl_low<=0; sda_low<=0; slot<=0; word_out<=0; payload<=0;
            received<=0; rdata<=0; address_phase<=0; reading<=0; missing<=0;
        end else begin
            done<=0;
            if (state==IDLE) begin
                if (start) begin
                    busy<=1; nack<=0; missing<=0; address_phase<=1;
                    word_out<={addr,read}; payload<=wdata; reading<=read;
                    state<=FREE; timer<=LAST; slot<=0;
                end
            end else if (state==FREE && !(scl_ff[1] && sda_ff[1])) timer<=LAST;
            else if ((state==RISE || state==STOP_WAIT) && !scl_ff[1]) timer<=LAST;
            else if (timer!=0) timer<=timer-1'b1;
            else begin
                timer<=LAST;
                case(state)
                    FREE: begin sda_low<=1; state<=START; end
                    START: begin scl_low<=1; state<=FALL; end
                    FALL: begin
                        // Release for target data, target ACK and our final NACK.
                        sda_low<=!receiving && slot!=8 && !word_out[7-slot[2:0]];
                        state<=SETUP;
                    end
                    SETUP: begin scl_low<=0; state<=RISE; end
                    RISE: begin
                        if (slot==8) missing<=!receiving && sda_ff[1];
                        else if (receiving) received[7-slot[2:0]]<=sda_ff[1];
                        state<=SAMPLE;
                    end
                    SAMPLE: begin
                        scl_low<=1;
                        if (slot!=8) begin slot<=slot+1'b1; state<=FALL; end
                        else if (missing || !address_phase) begin
                            nack<=missing;
                            if (receiving) rdata<=received;
                            state<=STOP_LOW;
                        end else begin
                            address_phase<=0; word_out<=payload; slot<=0; state<=FALL;
                        end
                    end
                    STOP_LOW: begin sda_low<=1; state<=STOP_SETUP; end
                    STOP_SETUP: begin scl_low<=0; state<=STOP_WAIT; end
                    STOP_WAIT: begin sda_low<=0; state<=RELEASE; end
                    RELEASE: begin busy<=0; done<=1; state<=IDLE; end
                    default: begin
                        state<=IDLE; scl_low<=0; sda_low<=0; busy<=0;
                    end
                endcase
            end
        end
    end
endmodule
