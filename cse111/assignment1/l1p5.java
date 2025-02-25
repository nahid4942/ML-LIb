package assignment1;

import java.util.Scanner;

public class l1p5 
{

    public static void main(String[] args)
     {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter the length of the array: ");

        int length = sc.nextInt();
        int[] arr = new int[length];

        for (int i = 0; i < length; i++)
         {
            arr[i] = sc.nextInt();
         }

        for (int i = 0; i < length / 2; i++) 
        {
            int temp = arr[i];
            arr[i] = arr[length - 1 - i];
            arr[length - 1 - i] = temp;
        }

        for (int num : arr) 
        {
            System.out.print(num + " ");
        }

        
    }
}

