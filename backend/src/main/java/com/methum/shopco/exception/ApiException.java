package com.methum.shopco.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/** An expected failure that maps straight to an HTTP status and, optionally, one form field. */
@Getter
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String field;

    public ApiException(HttpStatus status, String message) {
        this(status, message, null);
    }

    public ApiException(HttpStatus status, String message, String field) {
        super(message);
        this.status = status;
        this.field = field;
    }
}
