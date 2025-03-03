package assignment2;
 
public class Tester3 {
    public static void main(String[] args) 
    {

        Employee e1 = new Employee();
        Employee e2 = new Employee();
        Employee e3 = new Employee();

        e1.newemployee("Harry Potter");

        e2.newemployee("Hermione Granger");

        e3.newemployee("Ron Weasley");


        System.out.println("1 ==========");
        e1.displayinfo();

        System.out.println("2 ==========");
        e2.displayinfo();

        System.out.println("3 ==========");
        e3.displayinfo();

        System.out.println("4 ==========");
        e1.calculatetax();
        System.out.println("5 ==========");

        e1.promoteemployee("lead");
        System.out.println("6 ==========");

        e1.calculatetax();
        System.out.println("7 ==========");

        e1.displayinfo();
        System.out.println("8 ==========");

        e3.promoteemployee("manager");
        System.out.println("9 ==========");
        e3.calculatetax();

        System.out.println("10 ==========");
        e3.displayinfo();

    }
}
