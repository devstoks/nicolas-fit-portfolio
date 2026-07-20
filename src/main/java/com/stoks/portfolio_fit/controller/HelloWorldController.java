package com.stoks.portfolio_fit.controller;

import com.stoks.portfolio_fit.domain.User;
import com.stoks.portfolio_fit.service.HelloWorldService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/hello")
public class HelloWorldController {

    //@Autowired
    //private HelloWorldService helloWorldService;

    /* instanciando a Classe para exibir a mensagem - via construtor
        public HelloWorldController(HelloWorldService helloWorldService) {
            this.helloWorldService = helloWorldService;
        } */


    // variavel
    private User ultimousuario;

    @GetMapping
public  String getUltimousuario(){
        if(ultimousuario == null){
            return "nenhum usuario encontrado";
        }
        return "ultimo usuario encontrado" + ultimousuario.getName();
    }

    @PostMapping
    public String helloWorldPost(@RequestBody User body){

        ultimousuario = body;
        return "Recebido!";
    }
}