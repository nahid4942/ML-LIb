package assignment2;

public class AssignmentTester 
{
    public static void main(String[] args)
    {
        Assignment a1 = new Assignment();


        a1.printDetails();
        System.out.println("1---------------");
        a1.tasks = 11;
        a1.difficulty = "Moderate";

        a1.submission = true;
        a1.printDetails();
        System.out.println("2---------------");
        System.out.println(a1.makeOptional());
        System.out.println("3---------------");

        a1.printDetails();
        System.out.println("4---------------");

        Assignment a2 = new Assignment();

        a2.tasks = 12;
        a2.difficulty = "Hard";
        a2.submission = false;

        a2.printDetails();
        System.out.println("5---------------");
        System.out.println(a2.makeOptional());

    }
}