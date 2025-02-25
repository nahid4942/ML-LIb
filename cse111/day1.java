import java.util.Scanner;
public class day1 
{
    public static void main(String[]args)
    {
        Scanner sc = new Scanner(System.in);

        String word = sc.nextLine();
        String rev ="";

        for (int i = word.length()-1 ; i <= word.length();i--)
        {
            char w = word.charAt(i);
            rev =rev+w;
        }
        System.out.println("reverse word"+rev);



    }
}

