package assignment1;

import java.util.Scanner;

public class l1p1
{
    public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        int sum = 0, count = 0;
        int min = 0;
        int max = 0;
        
        System.out.println("enter 10 numbers:");
        
        for (int i = 0; i < 10; i++) 
        {
            int num = sc.nextInt();
            
            
            if (num > 0 && num % 2 != 0) {
                sum += num;
                count++;
                
                
                if (num < min) {
                    min = num;
                }
                if (num > max) {
                    max = num;
                }
            }
        }
        
        if (count > 0) 
        {
            double avg = (double) sum / count;

            System.out.println("Sum = " + sum);
            System.out.println("Minimum = " + min);
            System.out.println("Maximum = " + max);
            System.out.println("Average = " + avg);
        } else 
        {
            System.out.println("no odd");
        }
    }
}
