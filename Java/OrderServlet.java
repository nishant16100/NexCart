package com.nexcart;
import java.io.*;
import javax.servlet.*;
import javax.servlet.http.*;
import java.sql.*;

public class OrderServlet extends HttpServlet {

    protected void doPost(
            HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        int userId =
                Integer.parseInt(
                        request.getParameter("userId"));

        double total =
                Double.parseDouble(
                        request.getParameter("total"));

        try {

            Connection con =
                    DBConnection.getConnection();

            PreparedStatement ps =
                    con.prepareStatement(
                            "INSERT INTO orders(user_id,total) VALUES(?,?)");

            ps.setInt(1, userId);
            ps.setDouble(2, total);

            ps.executeUpdate();

            response.getWriter()
                    .println("Order Placed Successfully");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
