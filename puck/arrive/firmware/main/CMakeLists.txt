idf_component_register(
    SRCS "main.c" "board.c" "bell.c" "../../core/arrive.c"
    INCLUDE_DIRS "." "../../core"
    REQUIRES esp_lcd esp_driver_spi esp_driver_i2c esp_driver_i2s esp_driver_gpio esp_driver_usb_serial_jtag nvs_flash esp_timer)
target_compile_options(${COMPONENT_LIB} PRIVATE -O2)
