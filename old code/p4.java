import java.util.Scanner;

public class p4 {
    public static void main(String[]args){
        Scanner sc = new Scanner(System.in);

        System.out.println("enter n1: ");
        int n1 = sc.nextInt();

        System.out.println("enter n2: ");
        int n2 = sc.nextInt();

        System.out.println("enter n3: ");
        int n3 = sc.nextInt();

        if ( n1 > n2 || n1>n3)
        {
            System.out.println("gratest : ");
        } else if (n1==n2 || n2==n3){
            System.out.println("all are equal");
        }
        
        }
        



    }
    

