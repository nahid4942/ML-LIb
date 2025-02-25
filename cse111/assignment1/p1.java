package assignment1;
import java.util.Scanner;
public class p1 
{
  public static void main(String[]args)
  {
    Scanner sc = new Scanner(System.in);

    int sum = 0;

    for ( int i = 0 ; i <=10;i++)
    {
        System.out.println("enter an integer :");
        int n = sc.nextInt();
        sum = sum+n;

    }
   System.out.println("sum :" +sum);
  }
    
}
