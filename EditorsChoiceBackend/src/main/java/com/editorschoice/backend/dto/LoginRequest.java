package com.editorschoice.backend.dto;

public class LoginRequest {
    private String identifier; // can be email or username
    private String password;
    
    public LoginRequest() {}

    public String getIdentifier() {
        return identifier;
    }

    public void setIdentifier(String identifier) {
        this.identifier = identifier;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
