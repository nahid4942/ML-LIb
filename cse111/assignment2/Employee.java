package assignment2;


public class Employee {
    public String name; 
    public double salary = 30000.0; 
    public String designation = "junior"; 

    
    public void newemployee(String name) 
    {
        this.name = name;
    }

    
    public void displayinfo() 
    {
        System.out.println("Employee Name: " + name);
        System.out.println("Employee Salary: " + salary + " Tk");
        System.out.println("Employee Designation: " + designation);
    }

    
    public void calculatetax() 
    {
        if (salary > 50000) 
        {
            double tax = salary * 0.30;
            System.out.println(name + " Tax Amount: " + String.format("%.2f", tax) + " Tk");
        } else if (salary > 30000) 
        {
            double tax = salary * 0.10;
            System.out.println(name + " Tax Amount: " + String.format("%.2f", tax) + " Tk");
        } else 
        {
            System.out.println("No need to pay tax");
        }
    }

    
    public void promoteemployee(String newDesignation)
     {
        switch (newDesignation.toLowerCase()) 
        {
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
