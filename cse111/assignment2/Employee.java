package assignment2;


public class Employee {
    public String name; // Employee name
    public double salary = 30000.0; // Default salary
    public String designation = "junior"; // Default designation

    // Method to initialize a new employee
    public void newEmployee(String name) {
        this.name = name;
    }

    // Method to display employee information
    public void displayInfo() {
        System.out.println("Employee Name: " + name);
        System.out.println("Employee Salary: " + salary + " Tk");
        System.out.println("Employee Designation: " + designation);
    }

    // Method to calculate tax based on salary
    public void calculateTax() {
        if (salary > 50000) {
            double tax = salary * 0.30;
            System.out.println(name + " Tax Amount: " + String.format("%.2f", tax) + " Tk");
        } else if (salary > 30000) {
            double tax = salary * 0.10;
            System.out.println(name + " Tax Amount: " + String.format("%.2f", tax) + " Tk");
        } else {
            System.out.println("No need to pay tax");
        }
    }

    // Method to promote an employee
    public void promoteEmployee(String newDesignation) {
        switch (newDesignation.toLowerCase()) {
            case "senior":
                salary += 25000;
                designation = "senior";
                break;
            case "lead":
                salary += 50000;
                designation = "lead";
                break;
            case "manager":
                salary += 75000;
                designation = "manager";
                break;
            default:
                System.out.println("Invalid promotion designation.");
                return;
        }
        System.out.println(name + " has been promoted to " + designation);
        System.out.println("New Salary: " + String.format("%.2f", salary) + " Tk");
    }
}
