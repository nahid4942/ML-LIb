package cse111.assignment3;

public class Reader 
{
    public String name;
    public int capacity;
    public String[] books;
    public int bookC;

    public Reader() 
    {
        this.name = "New user";
        this.capacity = 0;

        this.books = new String[0];
        this.bookC = 0;
    }

   
    public void addBook(String b) 
    {
        if (this.bookC < this.capacity) {
            this.books[this.bookC] = b;
            this.bookC++;
        } else 
        {
            System.out.println("No more capacity");
        }
    }

    public void createReader(String n, int c) 
    {
        this.name = n;
        this.capacity = c;
        this.books = new String[capacity];
        System.out.println("A new reader is created!"); ;
    }


    public void readerInfo() 
    {
        System.out.println("Name: " + this.name);

        System.out.println("Capacity: " + this.capacity);

        System.out.println("Books: ");

        if (this.bookC == 0) 
        {
            System.out.println("No books added yet");
        } else 
        {
            for (int i = 0; i < this.bookC; i++) 
            {
                System.out.println("Book " + (i + 1) + ": " + this.books[i]);
            }
        }
    }
}