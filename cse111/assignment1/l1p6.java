package assignment1;
import java.util.Scanner;

public class l1p6 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("N = ");
        int N = sc.nextInt();

        int[] array = new int[N];

        System.out.println("Enter " + N + " numbers:");
        for (int i = 0; i < N; i++) {
            array[i] = sc.nextInt();
        }

        System.out.println("Output:");
        for (int i = 0; i < N; i++) {
            int count = 1;
            if (array[i] != Integer.MIN_VALUE)
             {
                for (int j = i + 1; j < N; j++) 
                {
                    if (array[i] == array[j])
                     {
                        count++;
                        array[j] = Integer.MIN_VALUE;
                    }
                }
                System.out.println(array[i] + " - " + count + " times");
            }
        }

        
    }
}