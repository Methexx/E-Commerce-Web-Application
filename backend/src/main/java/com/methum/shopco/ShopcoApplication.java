package com.methum.shopco;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ShopcoApplication {

	public static void main(String[] args) {
		SpringApplication.run(ShopcoApplication.class, args);
	}

}
