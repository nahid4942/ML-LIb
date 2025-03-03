package assignment2;

public class Course
 {
    public String cn;

    public String cc;
     
    public int credit;

    
    public void updatedetails(String name, String code, int credit) 
    {
        this.cn = name;

        this.cc = code;

        this.credit = credit;
    
    }

    
    public void displayCourse() 
    {
        System.out.println("Course Name: " + cn);

        System.out.println("Course Code: " + cc);

        System.out.println("Course Credit: " + credit);
    }
}