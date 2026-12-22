# the board driver is arrive's (puck/arrive/firmware/main/board.c), without its own audio; the codecs come through esp_codec_dev
idf_component_register(
    SRCS "main.c" "../../../arrive/firmware/main/board.c"
    INCLUDE_DIRS "." "../../../arrive/firmware/main" "../../../arrive/core"
    REQUIRES esp_codec_dev esp_lcd esp_driver_spi esp_driver_i2c esp_driver_i2s esp_driver_gpio esp_driver_usb_serial_jtag esp_timer)
target_compile_options(${COMPONENT_LIB} PRIVATE -O2 -DBOARD_NO_AUDIO -Wno-unused-function)
