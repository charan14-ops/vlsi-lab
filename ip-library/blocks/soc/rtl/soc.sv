`timescale 1ns/1ps
module soc #(
    parameter integer CLK_HZ=50000000, BAUD=115200
)(
    input wire clk, rst_n, psel, penable, pwrite,
    input wire [7:0] paddr,
    input wire [31:0] pwdata,
    output reg [31:0] prdata,
    output wire pready, pslverr,
    input wire rx,
    output wire tx,
    input wire [7:0] gpio_i,
    output reg [7:0] gpio_o,
    output wire pwm,
    output reg irq
);
    localparam [7:0] DATA=8'h00, STATUS=8'h04, GPIO_OUT=8'h10, GPIO_IN=8'h14,
                     PERIOD=8'h20, DUTY=8'h24, ENABLE=8'h28, PENDING=8'h2c;
    reg [15:0] period_reg, duty_reg;
    reg timer_en, armed, error;
    wire tx_ready, rx_valid, tick, parity_error, frame_error, overrun;
    wire [7:0] rx_data;
    wire unused_high = |pwdata[31:16];

    // One setup arms one access. The bus master holds address and payload stable.
    always @(posedge clk or negedge rst_n)
        if (!rst_n) armed <= 0;
        else armed <= psel && !penable;
    assign pready = rst_n && armed && psel && penable;
    assign pslverr = pready && error;
    wire commit = pready && !error;
    wire wr = commit && pwrite;
    always @* begin
        prdata = 0;
        error = 0;
        case (paddr)
            DATA: begin
                error = pwrite ? !tx_ready : !rx_valid;
                if (!pwrite && rx_valid) prdata[7:0] = rx_data;
            end
            STATUS: begin
                error = pwrite;
                prdata[4:0] = {overrun,frame_error,parity_error,rx_valid,tx_ready};
            end
            GPIO_OUT: prdata[7:0] = gpio_o;
            GPIO_IN: begin error = pwrite; prdata[7:0] = gpio_i; end
            PERIOD: prdata[15:0] = period_reg;
            DUTY: prdata[15:0] = duty_reg;
            ENABLE: prdata[0] = timer_en;
            PENDING: prdata[0] = irq;
            default: error = 1;
        endcase
    end

    uart #(.CLK_HZ(CLK_HZ),.BAUD(BAUD)) serial (
        .clk(clk), .rst_n(rst_n), .tx_data(pwdata[7:0]),
        .tx_valid(wr && paddr==DATA), .tx_ready(tx_ready), .tx(tx), .rx(rx),
        .rx_valid(rx_valid), .rx_data(rx_data),
        .rx_ready(commit && !pwrite && paddr==DATA),
        .parity_error(parity_error), .frame_error(frame_error), .overrun(overrun)
    );
    pwm_timer timer (
        .clk(clk), .rst_n(rst_n), .enable(timer_en), .period(period_reg),
        .duty(duty_reg), .pwm(pwm), .tick(tick)
    );
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            gpio_o <= 0;
            period_reg <= 0;
            duty_reg <= 0;
            timer_en <= 0;
            irq <= 0;
        end else begin
            if (wr) case (paddr)
                GPIO_OUT: gpio_o <= pwdata[7:0];
                PERIOD: period_reg <= pwdata[15:0];
                DUTY: duty_reg <= pwdata[15:0];
                ENABLE: timer_en <= pwdata[0];
                default: ;
            endcase
            // Set dominates a coincident write-one-to-clear.
            if (tick) irq <= 1;
            else if (wr && paddr==PENDING && pwdata[0]) irq <= 0;
        end
    end
endmodule
