import java.util.Scanner;

public class p3{
    public static void main(String[]args){
        Scanner sc = new Scanner(System.in);

        System.out.println("enter first number:");
        int num1 = sc.nextInt();
        
        System.out.println("enter second number:");     
        int num2 = sc.nextInt();
        
        System.out.println("Enter oparator");
        char op = sc.next().charAt(0);

         if ( op == '+'){
            System.out.println("sum is : "+ num1 + num2);
         }
         else if ( op == '-'){
            System.out.println("differance "+( num1 - num2));
         }
         else if (op == '*'){
            System.out.println("multiplixcation " + (num1 * num2));
         }
         else if (op == '/'){
            System.out.println("division "+(num1 / num2 ));
         }
         else{
            System.out.println("error");
         }

    }
}