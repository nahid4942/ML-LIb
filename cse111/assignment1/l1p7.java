package assignment1;
import java.util.Scanner;

public class l1p7 {
    

    public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        System.out.print("N = ");
        int N = sc.nextInt();

        double[] orarray = new double[N];

        System.out.println(" enter the elements of the array:");

        for (int i = 0; i < N; i++)
         {
            orarray[i] = sc.nextDouble();
        }

        int newSize = 0;

        int rc = 0;

        for (int i = 0; i < N; i++)
         {
            if (i == 0 || orarray[i] != orarray[i - 1]) {
                newSize++;
            } else {
                rc++;
            }
        }

        double[] newarray = new double[newSize];

        int index = 0;


        for (int i = 0; i < N; i++) 
        {
            if (i == 0 || orarray[i] != orarray[i - 1]) {
                newarray[index++] = orarray[i];
            }
        }

        System.out.print("new array: ");


        for (double num : newarray)
         {
            System.out.print(num + "  ");
        }

        System.out.println();


        System.out.println("Removed elements: " + rc);

        
    }
}
    

