package assignment2;

public class Tester7 
{
    public static void main(String[] args)
     {
        CellPhone p1 = new CellPhone();


        p1.printdetails();
        p1.model = "Nokia 1100";
        System.out.println("1##################");
        p1.storeContact("Joy - 01834");
        System.out.println("===================");

        p1.printdetails();
        System.out.println("2##################");
        p1.storeContact("Toya - 01334");
        p1.storeContact("Aayan - 01135");
        System.out.println("===================");

        p1.printdetails();
        System.out.println("3##################");
        p1.storeContact("Sani - 01441");
        System.out.println("===================");

        p1.printdetails();

    }
}