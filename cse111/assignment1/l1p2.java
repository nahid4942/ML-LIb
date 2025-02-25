package assignment1;
import java.util.Scanner;

public class l1p2 {
    public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        System.out.println("Enter 2 numbers: ");

        int num1 = sc.nextInt();
        int num2 = sc.nextInt();

        int start = Math.min(num1, num2);

        int end = Math.max(num1, num2);

        int pc = 0;

        for (int i = start; i <= end; i++) 
        {
            if (i > 1) 
            {
                int flag = 1;
                for (int j = 2; j * j <= i; j++) 
                {
                    if (i % j == 0) {
                        flag = 0;
                        break;
                    }
                }
                if (flag == 1) 
                {
                    pc++;
                }
            }
        }

        System.out.println("There are " + pc + " prime numbers between " + start + " and " + end + ".");

        
    }
}
