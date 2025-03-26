package cse111.assignment3;

public class Student 
{
    public String name;
    public String department;
    public double cgpa;
    public int credit;
    public String scholarship;

    public Student() 
    {
        this.name = "Not Set";
        this.department = "CSE";
        this.cgpa = 0.0;
        this.credit = 9;
        this.scholarship = "Not Set";
    }

    public void updateDetails(String n, double c, int cr, String d) 
    {
        this.name = n;
        this.cgpa = c;
        this.credit = cr;
        this.department = d;
    }

    public void updateDetails(String n, double c, int cr) 
    {
        this.name = n;
        this.cgpa = c;
        this.credit = cr;
    }

    public void updateDetails(String n, double c)
     {
        this.name = n;
        this.cgpa = c;
    }

    public void checkScholarshipEligibility()
     {
        if (this.cgpa >= 3.5 && this.credit > 10)
         {
            if (this.cgpa >= 3.7) 
            {
                this.scholarship = "Merit based scholarship";

                System.out.println(this.name + " is eligible for Merit based scholarship");
            }
             else
              {
                this.scholarship = "Need based scholarship";
                System.out.println(this.name + " is eligible for Need based scholarship");
            }
        } else {
            this.scholarship = "No scholarship";
            System.out.println(this.name + " is not eligible for scholarship");
        }
    }

    public void showDetails()
     {
        System.out.println("Name: " + this.name);

        System.out.println("Department: " + this.department);

        System.out.println("CGPA: " + this.cgpa);

        System.out.println("Credits: " + this.credit);

        System.out.println("Scholarship Status: " + this.scholarship);

    }
}