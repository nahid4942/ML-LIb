#include <stdio.h>

void addition(){
    int a, b;
    printf("Enter first number: ");
    scanf("%d", &a);
    printf("Enter second number: ");
    scanf("%d", &b);
    printf("Addition of %d and %d is %d", a, b, a , b);

}

int main()
{
addition();
return 0;
}