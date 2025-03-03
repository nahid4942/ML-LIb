package assignment2;

public class Tester6 
{
    public static void main(String[] args) 
    {
        Imaginarynumber num1 = new Imaginarynumber();

        num1.pn();

        System.out.println("1********");

        num1.rp = 3;

        num1.ip = 7;

        num1.pn();

        System.out.println("2********");

        Imaginarynumber num2 = new Imaginarynumber();

        num2.rp = 1;

        num2.ip = 9;

        num2.pn();
    }
}
