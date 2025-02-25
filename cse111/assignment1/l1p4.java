package assignment1;

import java.util.Scanner;

public class l1p4 { public static void main(String[] args) 
    {
        Scanner sc = new Scanner(System.in);

        String input = sc.next();
        String result = "";

        for (int i = 0; i < input.length(); i++)
         {
            char ch = input.charAt(i);

            if (ch == 'a') 
            {
                result += 'z';
            } else {
                result += (char) (ch - 1);
            }
        }

        System.out.println(result);

       
    }
}
    

