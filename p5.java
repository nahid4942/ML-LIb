import java.util.Scanner;

public class p5 {
    public static void main(String[]args)
    {
        Scanner sc = new Scanner(System.in);

        System.out.println("enter a string : ");
        char [] letters = sc.nextLine().toCharArray();

        System.out.println("reversed string: ");

        String rev = "";

        for(int i =letters.length -1 ; i>=0;i--)
        {
            
            rev = rev + letters[i];
        }
        System.out.println(rev);

    }
}
