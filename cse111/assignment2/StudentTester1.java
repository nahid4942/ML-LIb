package assignment2;

public class StudentTester1 {
    public static void main(String[] args) 
    {
        Student s1 = new Student();

        System.out.println("name of the Student:  " + s1.name);

        System.out.println("ID : " + s1.id);

        s1.name = "Bob";

        s1.id = 123;

        System.out.println("name of the Student: " + s1.name);
        
        System.out.println("ID: " + s1.id);
    }
}