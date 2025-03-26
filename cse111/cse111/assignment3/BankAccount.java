package cse111.assignment3;

public class BankAccount 
{
    public int accno;
    public String acctype;

    public BankAccount() 
    {
        this.accno = 0;
        this.acctype = "Not Set";
    }

    public void setInfo(int n, String s) 
    {
        this.accno = n;
        this.acctype = s;

        System.out.println("Account information updated!");
    }

    public String printDetails() 
    {
        return "Account No: " + this.accno + "\nType: " + this.acctype;
    }
}