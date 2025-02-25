package assignment1;
import java.util.Scanner;

public class l1p8 {
    public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        System.out.print("row = ");
        int row = sc.nextInt();

        System.out.print("column = ");
        int column = sc.nextInt();

        int[][] arr = new int[row][column];

        System.out.println("Enter the elements of the  array:");
        for (int i = 0; i < row; i++)
         {
            for (int j = 0; j < column; j++)
             {
                arr[i][j] = sc.nextInt();
            }
        }

        System.out.println(" Array:");
        for (int i = 0; i < row; i++)
         {
            for (int j = 0; j < column; j++)
             {
                System.out.print(arr[i][j] + " ");
            }

            System.out.println();
        }

           int[] arr1D = new int[row * column];
               int index = 0;

        for (int i = 0; i < row; i++) 
        {
            for (int j = 0; j < column; j++)
             {
                arr1D[index++] = arr[i][j];
            }
        }

        System.out.println("1D Array:");

        for (int num : arr1D)
         {
            System.out.print(num + " ");
        }

     
    }
}