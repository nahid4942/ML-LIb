package assignment2;

public class Tester5 
{
    public static void main(String[] args) 
    {
        Course c1 = new Course();
        Course c2 = new Course();

        c1.updatedetails("Programming Language I", "CSE110", 3);
        System.out.println("========== 1 ==========");

        c1.displayCourse();
        c2.updatedetails("Data Structures", "CSE220", 3);
        System.out.println("========== 2 ==========");

        c2.displayCourse();
        c1.updatedetails("Programming Language II", "CSE111", 3);
        System.out.println("========== 3 ==========");
        
        c1.displayCourse();
    }
}