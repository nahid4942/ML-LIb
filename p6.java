import java.util.Scanner;
public class p6 {

public static void main(String[]args)
{
   Scanner sc = new Scanner(System.in);
   System.out.println("enter word");

   String word = sc.nextLine();


   for (int i = 0 ; i <=word.length() ; i++)
   {
      char test = word.charAt(i);
      System.out.println(test);
   
   }

   

}
    
}
