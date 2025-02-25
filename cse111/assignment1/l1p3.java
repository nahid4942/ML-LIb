package assignment1;
import java.util.Scanner;
public class l1p3 
{
    public static void main(String[] args)
     {
        Scanner sc = new Scanner(System.in);

        String str1 = sc.nextLine();
        String str2 = sc.nextLine();

        String concatenated = str1 + " " + str2;
        int sum = 0;

        for (int i = 0; i < concatenated.length(); i++) {
            sum += concatenated.charAt(i);
        }

        System.out.println(concatenated);
        System.out.println(sum);

       
    }
}
