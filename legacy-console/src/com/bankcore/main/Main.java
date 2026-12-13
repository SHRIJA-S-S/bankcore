package com.bankcore.main;

/**
 * Main is the Java application entry point (contains the JVM main method).
 *
 * Why this class exists:
 * Every standalone Java application needs a public static void main(String[] args)
 * method as its starting point. We keep main() intentionally minimal and delegate
 * the actual startup logic to BankCoreApp.
 */
public class Main {

    public static void main(String[] args) {
        // Create the application coordinator and launch BankCore
        BankCoreApp app = new BankCoreApp();
        app.start();
    }
}
