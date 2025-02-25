package assignment1;

import java.util.Scanner;

public class l1p9 {
    public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter the size of the square matrix : ");

        int N = sc.nextInt();

        int[][] matrix = new int[N][N];

        System.out.println("Enter the elements of the matrix:");

        for (int i = 0; i < N; i++) 
        {
            for (int j = 0; j < N; j++) 
            {
                matrix[i][j] = sc.nextInt();
            }
        }

        boolean isIdentity = true;

        for (int i = 0; i < N; i++) {
            for (int j = 0; j < N; j++)
             {
                if (i == j) {
                    if (matrix[i][j] != 1) {
                        isIdentity = false;
                        break;
                    }
                } else {
                    if (matrix[i][j] != 0) {
                        isIdentity = false;
                        break;
                    }
                }
            }
            if (!isIdentity) {
                break;
            }
        }

        if (isIdentity)
         {
            System.out.println("Identity Matrix");
        } else
         {
            System.out.println("Not an Identity Matrix");
        }

        
    }
}
